"use client";

import { useEffect, useMemo, useRef, useState, useCallback, type ChangeEvent } from "react";
import Image from "next/image";
import { Camera, Check, Loader2, Upload, X } from "lucide-react";
import { v4 as uuidv4 } from "uuid";

import ClothCaptureScreen from "@/components/cloth-capture-screen";
import LookModal from "@/components/look-modal";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { centerScrollElement, findClosestCenteredIndex } from "@/lib/galleryScroll";
import { getSavedLooks, removeSavedLook, syncSavedLooksFromServer } from "@/lib/savedLooksStorage";
import { generateLqip, getLqipFromCache } from '@/lib/lqip';
import { useWardrobeStore } from "@/stores/useWardrobeStore";
import type { OutfitBatch, OutfitVariant } from "@/types/outfit";
import type { ClothingCategory, WardrobeItem } from "@/types/wardrobe";

type WardrobePanelProps = {
  characterImageUrl: string;
  onNavigateToCapture?: () => void;
};

// Defensive URL checker for wardrobe images
const isValidImageUrl = (url: string | null | undefined): boolean => {
  if (!url || url === "" || url === "undefined" || url === "null" || url === "undefined") return false;
  try {
    if (typeof url !== "string") return false;
    if (url.startsWith("data:")) return true;
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

type SavedLookImageProps = {
  src?: string | null;
  name: string;
};

function SavedLookImage({ src, name }: SavedLookImageProps) {
  const [errored, setErrored] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lqip, setLqip] = useState<string | null>(null);
  const isValid = isValidImageUrl(src) && !errored;

  useEffect(() => {
    setLoading(true);
    setErrored(false);
    setLqip(null);

    if (!isValidImageUrl(src)) {
      return;
    }

    let cancelled = false;
    const cached = getLqipFromCache(src as string);
    if (cached) {
      setLqip(cached);
    } else {
      void generateLqip(src as string).then((data) => {
        if (!cancelled && data) setLqip(data);
      }).catch(() => {});
    }
    return () => { cancelled = true };
  }, [src]);

  if (!isValid) {
    return (
      <div className="relative h-full w-full bg-white">
        <Image src="/placeholder.svg" alt={name} fill className="bg-white object-contain object-top" sizes="120px" />
        <span className="sr-only">{name}</span>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {/* LQIP blurred background */}
      {lqip ? (
        <img src={lqip} alt="preview" className="absolute inset-0 h-full w-full object-cover blur-[6px] scale-105" />
      ) : (
        loading ? <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-white/75 via-white/60 to-white/75" /> : null
      )}

      <Image
        src={src as string}
        alt={name}
        fill
        className={`bg-white transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
        style={{ objectFit: "cover", objectPosition: "center center" }}
        sizes="120px"
        quality={100}
        onError={() => setErrored(true)}
        onLoadingComplete={() => setLoading(false)}
      />
    </div>
  );
}

function WardrobeImage({ src, name }: { src?: string | null; name: string }) {
  const [errored, setErrored] = useState(false);

  if (!isValidImageUrl(src) || errored) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2" style={{ backgroundColor: '#F3F3F3' }}>
        <Camera className="h-8 w-8 text-[#9E9E9E]" />
      </div>
    );
  }

  return (
    // next/image supports onError
    <Image
      src={src as string}
      alt={name}
      fill
      className="bg-white"
      style={{ objectFit: 'contain', objectPosition: 'center center' }}
      sizes="(max-width: 768px) 50vw, (max-width: 1280px) 28vw, 18vw"
      quality={100}
      onError={() => setErrored(true)}
    />
  );
}

const TABS: Array<{ label: string; value: ClothingCategory | "all" }> = [
  { label: "All", value: "all" },
  { label: "Tops", value: "top" },
  { label: "Bottoms", value: "bottom" },
  { label: "Shoes", value: "shoes" },
  { label: "Accessories", value: "accessory" },
  { label: "Full Outfits", value: "full_outfit" },
];

export default function WardrobePanel({ characterImageUrl, onNavigateToCapture }: WardrobePanelProps) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<number>(0);

  const items = useWardrobeStore((state) => state.items);
  const activeCategory = useWardrobeStore((state) => state.activeCategory);
  const setActiveCategory = useWardrobeStore((state) => state.setActiveCategory);
  const addItem = useWardrobeStore((state) => state.addItem);
  const removeItem = useWardrobeStore((state) => state.removeItem);
  const hydrateFromServer = useWardrobeStore((state) => state.hydrateFromServer);
  const {
    triedOnImageUrl,
    setTriedOnImageUrl,
    isApplyingItem,
    setIsApplyingItem,
    activeItemId,
    setActiveItemId,
  } = useWardrobeStore();
  const selectedItem = useWardrobeStore((state) => state.selectedItem);

  const [mounted, setMounted] = useState(false);
  const [showCapture, setShowCapture] = useState(false);
  const [processingGallery, setProcessingGallery] = useState(false);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [actionItemId, setActionItemId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [pendingDeleteItemId, setPendingDeleteItemId] = useState<string | null>(null);
  const [swipedBatchId, setSwipedBatchId] = useState<string | null>(null);
  const [selectedLook, setSelectedLook] = useState<OutfitVariant | null>(null);
  const [isLookModalOpen, setIsLookModalOpen] = useState(false);
  const [showLookActionSheet, setShowLookActionSheet] = useState(false);
  const [extractingLook, setExtractingLook] = useState(false);
  const [savedLooks, setSavedLooks] = useState<OutfitVariant[]>([]);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef(new Map<string, HTMLElement>());
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const scrollMemory = useRef<number | null>(null);

  const scrollToIndex = useCallback((index: number) => {
    const container = carouselRef.current;
    if (!container) return;
    const variant = savedLooks[index];
    if (!variant) return;
    const el = itemRefs.current.get(variant.id);
    if (!el) return;
    const target = centerScrollElement(container, el, 'smooth');
    scrollMemory.current = target;
  }, [savedLooks]);

  const goToIndex = useCallback((index: number) => {
    const idx = Math.max(0, Math.min(savedLooks.length - 1, index));
    setActiveIndex(idx);
    scrollToIndex(idx);
  }, [savedLooks.length, scrollToIndex]);

  const prevLook = useCallback(() => {
    goToIndex(activeIndex - 1);
    const prev = savedLooks[Math.max(0, activeIndex - 1)];
    if (prev) setSelectedLook(prev);
  }, [activeIndex, goToIndex, savedLooks]);

  const nextLook = useCallback(() => {
    goToIndex(activeIndex + 1);
    const next = savedLooks[Math.min(savedLooks.length - 1, activeIndex + 1)];
    if (next) setSelectedLook(next);
  }, [activeIndex, goToIndex, savedLooks]);

  const refreshSavedLooks = () => {
    setSavedLooks(getSavedLooks());
  };

  const syncWardrobeFromServer = async () => {
    try {
      const response = await fetch("/api/wardrobe", { cache: "no-store" });
      if (!response.ok) {
        return;
      }

      const payload = (await response.json()) as {
        items: unknown[];
        combos: Array<unknown>;
        outfitBatches: OutfitBatch[];
      };

      const safeItems = Array.isArray(payload.items) ? payload.items.filter(isValidWardrobeItem) : [];

      hydrateFromServer({
        items: safeItems,
        combos: [],
        outfitBatches: Array.isArray(payload.outfitBatches) ? payload.outfitBatches : [],
      });
    } catch {
      return;
    }
  };

  const persistWardrobeItem = async (item: WardrobeItem) => {
    await fetch("/api/wardrobe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "item", item }),
    });
  };

  const handleClothImageSelected = async (base64: string, source: "gallery" | "camera") => {
    const response = await fetch("/api/remove-cloth-bg", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64 }),
    });

    if (!response.ok) {
      const errorPayload = (await response.json().catch(() => ({}))) as {
        userMessage?: string;
        error?: string;
      };
      throw new Error(errorPayload.userMessage ?? errorPayload.error ?? "Please try another photo.");
    }

    const payload = (await response.json()) as { success?: boolean; cleanImageUrl?: string };
    if (!payload.cleanImageUrl) {
      throw new Error("Could not process that photo.");
    }

    const resolvedCategory: ClothingCategory = activeCategory === "all" ? "top" : activeCategory;
    const item: WardrobeItem = {
      id: uuidv4(),
      name: source === "gallery" ? "Gallery Clothing" : "Camera Clothing",
      category: resolvedCategory,
      image_url: payload.cleanImageUrl,
      source: "user_uploaded",
      created_at: new Date().toISOString(),
    };

    addItem(item);
    await persistWardrobeItem(item);
    setActiveCategory(resolvedCategory);
  };

  const handleGalleryFile = async (file: File) => {
    setProcessingGallery(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const dataUrl = event.target?.result;
          const base64 = typeof dataUrl === "string" ? dataUrl.split(",")[1] : null;
          if (!base64) {
            throw new Error("Could not read the selected file.");
          }

          await handleClothImageSelected(base64, "gallery");
        } catch (error) {
          const message = error instanceof Error ? error.message : "Please try another photo.";
          toast({ title: "Could not add from gallery", description: message });
        } finally {
          setProcessingGallery(false);
        }
      };

      reader.onerror = () => {
        toast({ title: "Could not add from gallery", description: "Please try another photo." });
        setProcessingGallery(false);
      };

      reader.readAsDataURL(file);
    } catch {
      setProcessingGallery(false);
      toast({ title: "Could not add from gallery", description: "Please try another photo." });
    }
  };

  const isValidWardrobeItem = (value: unknown): value is WardrobeItem => {
    if (!value || typeof value !== "object") {
      return false;
    }

    const candidate = value as Partial<WardrobeItem>;
    return (
      typeof candidate.id === "string" &&
      candidate.id.length > 0 &&
      typeof candidate.name === "string" &&
      candidate.name.length > 0 &&
      typeof candidate.image_url === "string" &&
      candidate.image_url.length > 0
    );
  };

  const displayImage = triedOnImageUrl || characterImageUrl || null;

  useEffect(() => {
    setMounted(true);
    void syncSavedLooksFromServer().then(refreshSavedLooks).catch(refreshSavedLooks);
    refreshSavedLooks();

    const onSavedLooksChanged = () => {
      refreshSavedLooks();
    };

    window.addEventListener("saved-looks-changed", onSavedLooksChanged);

    return () => {
      window.removeEventListener("saved-looks-changed", onSavedLooksChanged);
    };
  }, []);

  // Auto-center when opening modal or when selectedLook changes
  useEffect(() => {
    if (isLookModalOpen && selectedLook) {
      const idx = savedLooks.findIndex((v) => v.id === selectedLook.id);
      if (idx >= 0) {
        setActiveIndex(idx);
        // small timeout so layout stabilizes
        setTimeout(() => scrollToIndex(idx), 80);
      }
    }
  }, [isLookModalOpen, selectedLook, savedLooks, scrollToIndex]);

  const handleCameraCapture = (event: ChangeEvent<HTMLInputElement>) => {
    if (!event.currentTarget?.files?.length) return;

    const inputElement = event.currentTarget;
    inputElement.value = "";
    if (showCapture) {
      return;
    }

    setShowCapture(true);
  };

  const handleOpenGallery = () => {
    setShowGalleryPicker(true);
  };

  const handleOpenCamera = () => {
    const input = cameraInputRef.current;
    if (!input) {
      return;
    }

    if (typeof (input as HTMLInputElement & { showPicker?: () => void }).showPicker === "function") {
      (input as HTMLInputElement & { showPicker: () => void }).showPicker();
    }
  };

  const handleWardrobeGalleryItemSelect = async (item: WardrobeItem) => {
    try {
      setProcessingGallery(true);
      setShowGalleryPicker(false);

      const sourceUrl = item.image_url.startsWith("data:") ? item.image_url : item.original_image_url ?? item.image_url;
      const response = await fetch(sourceUrl);
      if (!response.ok) {
        throw new Error("Could not load that image.");
      }

      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result;
          if (typeof result === "string") {
            const payload = result.split(",")[1];
            if (payload) {
              resolve(payload);
              return;
            }
          }
          reject(new Error("Could not read that image."));
        };
        reader.onerror = () => reject(new Error("Could not read that image."));
        reader.readAsDataURL(blob);
      });

      await handleClothImageSelected(base64, "gallery");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try another photo.";
      toast({ title: "Could not add from gallery", description: message });
    } finally {
      setProcessingGallery(false);
    }
  };


  useEffect(() => {
    void syncWardrobeFromServer();
    void syncSavedLooksFromServer().then(refreshSavedLooks).catch(refreshSavedLooks);
    refreshSavedLooks();

    const refresh = () => {
      void syncWardrobeFromServer();
      void syncSavedLooksFromServer().then(refreshSavedLooks).catch(refreshSavedLooks);
      refreshSavedLooks();
    };

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [hydrateFromServer]);

  const visibleItems = useMemo(() => {
    const safeItems = items.filter(isValidWardrobeItem);
    return activeCategory === "all"
      ? safeItems
      : safeItems.filter((item) => item.category === activeCategory);
  }, [activeCategory, items]);

  const hasCharacterImage = Boolean(displayImage);

  const handleResetPreview = () => {
    setTriedOnImageUrl(null);
    setActiveItemId(null);
  };

  const handleTryOn = async (item: WardrobeItem) => {
    let characterBase: string | null = characterImageUrl || null;
    let userId = "default-user";
    let gender: "male" | "female" = "male";
    try {
      userId = window.localStorage.getItem("st_user_id") ?? window.localStorage.getItem("userId") ?? "default-user";
      const storedGender = window.localStorage.getItem("st_gender");
      if (storedGender === "female" || storedGender === "male") {
        gender = storedGender;
      }
    } catch {
      characterBase = null;
    }

    if (!characterBase) {
      toast({ title: "Please create your character first" });
      return;
    }

    setActiveItemId(item.id);
    setIsApplyingItem(true);
    try {
      const response = await fetch("/api/generate-outfit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: characterBase,
          prompt: "Make this person wear " + item.name + ", " + item.category,
          singleVariant: true,
          userId,
          gender,
        }),
      });
      const data = (await response.json()) as { image?: string };
      if (response.ok && data.image) {
        setTriedOnImageUrl(data.image);
      } else {
        toast({ title: "Could not apply item, please try again" });
      }
    } catch {
      toast({ title: "Could not apply item, please try again" });
    } finally {
      setIsApplyingItem(false);
      setActiveItemId(null);
    }
  };

  const handleDeleteItem = (item: WardrobeItem | null | undefined) => {
    if (!item || !item.id) {
      toast({ title: "Item is unavailable", description: "Please refresh and try again." });
      return;
    }

    const shouldDelete = window.confirm(`Remove ${item.name} from wardrobe?`);
    if (!shouldDelete) {
      return;
    }

    setPendingDeleteItemId(item.id);
    window.setTimeout(() => {
      void fetch("/api/wardrobe", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "item", id: item.id }),
      });
      removeItem(item.id);
      setPendingDeleteItemId(null);
      setActionItemId(null);
    }, 200);
  };

  const handleExtractClothesFromLook = async (look: OutfitVariant) => {
    setExtractingLook(true);
    try {
      const response = await fetch("/api/extract-clothes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: look.character_image_url }),
      });

      const payload = (await response.json()) as {
        items?: Array<{ name: string; category: ClothingCategory; image_url: string }>;
      };

      if (!response.ok || !payload.items) {
        throw new Error("Could not extract items");
      }

      const now = new Date().toISOString();
      const extractedItems = payload.items
        .filter((entry): entry is { name: string; category: ClothingCategory; image_url: string } => {
          return Boolean(entry?.name) && Boolean(entry?.category) && isValidImageUrl(entry?.image_url);
        })
        .map((entry) => ({
          id: uuidv4(),
          name: entry.name,
          category: entry.category,
          image_url: entry.image_url,
          original_image_url: look.character_image_url,
          source: "ai_generated" as const,
          created_at: now,
        }));

      for (const item of extractedItems) {
        addItem(item);
        void persistWardrobeItem(item);
      }

      toast({ title: `${extractedItems.length} items extracted from the look` });
      setShowLookActionSheet(false);
    } catch {
      toast({ title: "Could not extract items. Please try again." });
    } finally {
      setExtractingLook(false);
    }
  };

  const handleSaveName = (itemId: string) => {
    const nextName = editingName.trim().slice(0, 24);
    if (!nextName) {
      setEditingItemId(null);
      return;
    }
    void fetch("/api/wardrobe", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entity: "item", id: itemId, patch: { name: nextName } }),
    });
    const current = items.find((entry) => entry.id === itemId);
    if (current) {
      addItem({ ...current, name: nextName });
    }
    setEditingItemId(null);
  };

  if (!mounted) return null;

  return (
    <div className="flex w-full flex-col gap-4 pb-24">
      <section className="w-full overflow-hidden px-3 sm:px-4">
        {hasCharacterImage ? (
          <div className="relative mx-auto aspect-[9/16] w-full max-w-[360px] overflow-hidden rounded-2xl border border-[#E8E0D8] bg-[#F5F0EB] shadow-[0_8px_28px_rgba(44,24,16,0.08)]">
            <img
              src={displayImage as string}
              alt="Character"
              className="h-full w-full bg-white object-contain object-top"
              style={{ objectFit: 'contain', objectPosition: 'center top' }}
            />
            <button
              type="button"
              onClick={handleResetPreview}
              className="absolute"
              style={{
                top: 12,
                right: 12,
                background: "white",
                borderRadius: 50,
                padding: "6px 14px",
                fontSize: 12,
                fontWeight: 600,
                color: "#2C1810",
                boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                cursor: "pointer",
                border: "none",
              }}
            >
              ← Original
            </button>
          </div>
        ) : (
          <div className="mx-4 rounded-2xl bg-[var(--color-surface)] p-6 text-center shadow-[0_2px_16px_rgba(44,24,16,0.06)]">
            <p className="text-base font-semibold text-[var(--color-text-primary)]">No character yet</p>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">Generate your character first</p>
            <Button className="mt-4 h-[52px] rounded-[50px] bg-[var(--color-primary)] text-white" onClick={() => onNavigateToCapture?.()}>
              Create Character
            </Button>
          </div>
        )}
      </section>

      <section className="mx-0 rounded-2xl bg-[var(--color-surface)] shadow-[0_2px_16px_rgba(44,24,16,0.06)]">
        <div className="flex flex-row gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={`shrink-0 rounded-full px-5 py-2 text-[13px] transition-colors ${activeCategory === tab.value ? "bg-[#2C1810] text-white font-semibold" : "bg-[#F0EBE5] text-[#6B5E52]"}`}
              onClick={() => setActiveCategory(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 px-4 pb-4 pt-0">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              className={`relative aspect-[3/4] cursor-pointer overflow-hidden rounded-xl border border-[#E8E0D8] bg-white text-left shadow-[0_1px_8px_rgba(44,24,16,0.06)] transition-opacity ${pendingDeleteItemId === item.id ? "opacity-0" : "opacity-100"}`}
              onPointerDown={() => {
                longPressTimerRef.current = window.setTimeout(() => setActionItemId(item.id), 500);
              }}
              onPointerUp={() => {
                if (longPressTimerRef.current) {
                  window.clearTimeout(longPressTimerRef.current);
                }
              }}
              onClick={() => void handleTryOn(item)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  void handleTryOn(item);
                }
              }}
            >
              {actionItemId === item.id ? (
                <div className="absolute left-1/2 top-1 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white p-1 shadow-md">
                  <button type="button" className="rounded-full bg-[var(--color-primary)] px-3 py-1 text-xs text-white" onClick={(event) => { event.stopPropagation(); void handleTryOn(item); }}>Try On</button>
                  <button type="button" className="rounded-full px-3 py-1 text-xs text-[var(--color-error)]" onClick={(event) => { event.stopPropagation(); handleDeleteItem(item); }}>Delete</button>
                </div>
              ) : null}

              <div className="relative h-[80%] w-full bg-white">
                <WardrobeImage src={item.image_url} name={item.name} />

                {selectedItem?.id === item.id ? (
                  <div className="absolute right-2 top-2 rounded-full bg-[#2D7D4A] p-1 text-white shadow-sm">
                    <Check className="h-3.5 w-3.5" />
                  </div>
                ) : null}

                {isApplyingItem && activeItemId === item.id ? (
                  <div className="absolute inset-0 flex items-center justify-center rounded-[12px] bg-[rgba(255,255,255,0.8)]">
                    <span
                      style={{
                        width: 24,
                        height: 24,
                        border: "2.5px solid #2C1810",
                        borderTopColor: "transparent",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                  </div>
                ) : null}
              </div>

              <div className="px-[6px] py-[4px]">
                {editingItemId === item.id ? (
                  <input
                    value={editingName}
                    maxLength={24}
                    autoFocus
                    onClick={(event) => event.stopPropagation()}
                    onChange={(event) => setEditingName(event.target.value)}
                    onBlur={() => handleSaveName(item.id)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        handleSaveName(item.id);
                      }
                    }}
                    className="w-full rounded border border-[var(--color-border)] px-2 py-1 text-center text-[11px]"
                  />
                ) : (
                  <p
                    className="truncate whitespace-nowrap text-[11px] text-[#6B5E52]"
                    onDoubleClick={(event) => {
                      event.stopPropagation();
                      setEditingItemId(item.id);
                      setEditingName(item.name);
                    }}
                  >
                    {item.name}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-row gap-3 px-4 pb-4">
          <Button onClick={handleOpenCamera} className="h-[52px] flex-1 rounded-[50px] bg-[var(--color-primary)] text-white">
            <Camera className="mr-2 h-4 w-4" />
            Add from Camera
          </Button>
          <Button variant="outline" onClick={handleOpenGallery} className="h-[52px] flex-1 rounded-[50px] border-[1.5px] border-[var(--color-primary)] text-[var(--color-primary)]">
            {processingGallery ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            Add from Gallery
          </Button>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleCameraCapture}
        />

      </section>

      {showGalleryPicker ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 px-4 pb-4 pt-10 backdrop-blur-sm sm:items-center">
          <div className="w-full max-w-2xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
            <div className="flex items-center justify-between border-b border-[#F0E8DF] px-5 py-4">
              <div>
                <h3 className="text-[18px] font-semibold text-[#1A1108]">Pick from Wardrobe</h3>
                <p className="text-sm text-[#7B6A5D]">Choose an existing item to add without leaving the app.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryPicker(false)}
                className="rounded-full p-2 text-[#6B5E52] transition hover:bg-[#F6EFE8]"
                aria-label="Close gallery picker"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-5">
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E5D7CA] bg-[#FCF8F4] px-4 py-8 text-center text-sm text-[#7B6A5D]">
                  No wardrobe items yet. Capture or add one first.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void handleWardrobeGalleryItemSelect(item)}
                      className="group overflow-hidden rounded-2xl border border-[#F0E8DF] bg-white text-left shadow-[0_2px_10px_rgba(44,24,16,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(44,24,16,0.10)]"
                    >
                      <div className="relative aspect-[3/4] bg-[#FAF7F3]">
                        <Image
                          src={item.image_url}
                          alt={item.name}
                          fill
                          sizes="(max-width: 640px) 50vw, 33vw"
                          className="object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                      </div>
                      <div className="px-3 py-3">
                        <p className="line-clamp-1 text-sm font-medium text-[#1A1108]">{item.name}</p>
                        <p className="text-xs text-[#7B6A5D] capitalize">{item.category.replace("_", " ")}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <section className="rounded-2xl bg-[var(--color-surface)] p-0 shadow-[0_2px_16px_rgba(44,24,16,0.06)]">
        <p className="px-4 pb-2 pt-4 text-[18px] font-semibold text-[#1A1108]">My Looks</p>
        <div
          ref={carouselRef}
          tabIndex={0}
          className="flex gap-3 overflow-x-auto px-4 pb-4 snap-x snap-mandatory scroll-smooth touch-pan-x overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          onScroll={() => {
            const container = carouselRef.current;
            if (!container || itemRefs.current.size === 0) return;
            const orderedItems = savedLooks
              .map((variant) => itemRefs.current.get(variant.id))
              .filter((item): item is HTMLElement => Boolean(item));
            if (!orderedItems.length) return;
            const nextIndex = findClosestCenteredIndex(container, orderedItems);
            if (nextIndex !== activeIndex) {
              setActiveIndex(nextIndex);
            }
          }}
          onKeyDown={(e) => {
            // allow arrow navigation when focused
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              const prev = Math.max(0, activeIndex - 1);
              setActiveIndex(prev);
              const el = savedLooks[prev];
              if (el) scrollToIndex(prev);
            }
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              const next = Math.min(savedLooks.length - 1, activeIndex + 1);
              setActiveIndex(next);
              const el = savedLooks[next];
              if (el) scrollToIndex(next);
            }
          }}
        >
          {savedLooks.map((variant: OutfitVariant) => (
              <button
                key={variant.id}
                type="button"
                onClick={() => {
                    const idx = savedLooks.findIndex((v) => v.id === variant.id);
                    setActiveIndex(idx);
                    scrollToIndex(idx);
                    setSelectedLook(variant);
                    setShowLookActionSheet(true);
                }}
                  className="group relative cursor-pointer flex-shrink-0 overflow-hidden rounded-2xl transform transition-all will-change-transform hover:scale-[1.03]"
                  style={{ width: "120px", height: "180px", scrollSnapAlign: 'center' }}
                  ref={(el) => { if (el) itemRefs.current.set(variant.id, el); else itemRefs.current.delete(variant.id); }}
              >
                  <div className={`relative h-full w-full bg-white shadow-[0_6px_20px_rgba(20,16,12,0.06)] ${activeIndex === savedLooks.findIndex(s => s.id===variant.id) ? 'ring-2 ring-emerald-300' : ''}`}>
                    <SavedLookImage src={variant.image_url} name={variant.name} />
                  </div>

                {/* Gradient Overlay */}
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5) 100%)" }}
                />

                {/* Outfit Name */}
                <p className="absolute bottom-2 left-2 right-2 truncate text-[11px] font-semibold text-white">{variant.name}</p>
              </button>
            ))}

          {savedLooks.length === 0 ? (
            <div className="flex min-h-[110px] w-full items-center justify-center rounded-xl border border-dashed border-[#d8c9a7] bg-[linear-gradient(180deg,_rgba(255,255,255,0.96),_rgba(248,244,236,0.9))] px-4 py-4 text-center text-xs text-zinc-600">
              Save your favorite generated looks using the heart button
            </div>
          ) : null}
        </div>
      </section>

      {showLookActionSheet && selectedLook ? (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setShowLookActionSheet(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 rounded-t-[20px] bg-white px-4 pb-6 pt-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-[#2C1810]">{selectedLook.name}</p>
              <button type="button" className="rounded-full p-1 text-[#6B5E52]" onClick={() => setShowLookActionSheet(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-[50px] rounded-[14px] border-[#2C1810] bg-white text-[#2C1810]"
                onClick={() => {
                  setShowLookActionSheet(false);
                  setIsLookModalOpen(true);
                }}
              >
                View Full Screen
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={extractingLook}
                className="h-[50px] rounded-[14px] border-[#2C1810] bg-white text-[#2C1810]"
                onClick={() => void handleExtractClothesFromLook(selectedLook)}
              >
                {extractingLook ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Extract Clothes
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="h-[50px] rounded-[14px] text-[#C0392B] hover:bg-[#f9ecea] hover:text-[#C0392B]"
                onClick={() => {
                  removeSavedLook(selectedLook.id);
                  refreshSavedLooks();
                  setShowLookActionSheet(false);
                }}
              >
                Delete Look
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Look Modal */}
      <LookModal
        isOpen={isLookModalOpen}
        look={selectedLook}
        onClose={() => {
          setIsLookModalOpen(false);
          setSelectedLook(null);
          // restore scroll memory smoothly
          if (scrollMemory.current && carouselRef.current) {
            carouselRef.current.scrollTo({ left: scrollMemory.current, behavior: 'smooth' });
          }
        }}
        onDelete={() => {
          if (selectedLook) {
            removeSavedLook(selectedLook.id);
            refreshSavedLooks();
          }
        }}
        onPrev={() => prevLook()}
        onNext={() => nextLook()}
        canPrev={activeIndex > 0}
        canNext={activeIndex < savedLooks.length - 1}
      />
      

      {showCapture ? (
        <ClothCaptureScreen
          onClose={() => setShowCapture(false)}
          onCapture={(item) => {
            void persistWardrobeItem(item);
            addItem(item);
            setShowCapture(false);
          }}
        />
      ) : null}
    </div>
  );
}
