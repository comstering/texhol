import { useState, useRef } from "react";
import { useAppStore } from "@/lib/store/useAppStore";
import { GameType, ScheduleType } from "@/types";

export const useCreateStoreModal = (onClose: () => void) => {
  const addStore = useAppStore((state) => state.addStore);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [gameTypes, setGameTypes] = useState<GameType[]>([]);

  // New game type form
  const [newGameTypeName, setNewGameTypeName] = useState("");
  const [scheduleType, setScheduleType] = useState<ScheduleType>("DAILY");
  const [dayOfWeek, setDayOfWeek] = useState<number>(0);
  const [description, setDescription] = useState("");

  const handleAddGameType = () => {
    if (!newGameTypeName.trim()) return;

    if (gameTypes.some((gt) => gt.name === newGameTypeName.trim())) {
      alert("이미 추가된 게임 종류입니다.");
      return;
    }

    const newGameType: GameType = {
      name: newGameTypeName.trim(),
      scheduleType,
      dayOfWeek: scheduleType === "WEEKLY" ? dayOfWeek : undefined,
      description: description.trim() || undefined,
    };

    setGameTypes([...gameTypes, newGameType]);
    setNewGameTypeName("");
    setScheduleType("DAILY");
    setDayOfWeek(0);
    setDescription("");
  };

  const handleRemoveGameType = (gameTypeName: string) => {
    setGameTypes(gameTypes.filter((gt) => gt.name !== gameTypeName));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      alert("이미지 파일만 업로드 가능합니다.");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("이미지 크기는 5MB 이하여야 합니다.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setImageUrl(base64String);
      setImagePreview(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageUrl("");
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = () => {
    if (!name.trim() || !location.trim()) {
      alert("지점명과 지역은 필수 입력 항목입니다.");
      return;
    }

    addStore({
      name: name.trim(),
      location: location.trim(),
      address: address.trim() || "",
      imageUrl: imageUrl.trim() || "/placeholder-store.jpg",
      gameTypes,
      players: [], // Empty players pool initially
      activeGames: [],
    });

    onClose();
  };

  return {
    // Form state
    name,
    setName,
    location,
    setLocation,
    address,
    setAddress,
    imageUrl,
    imagePreview,
    gameTypes,

    // Game type form state
    newGameTypeName,
    setNewGameTypeName,
    scheduleType,
    setScheduleType,
    dayOfWeek,
    setDayOfWeek,
    description,
    setDescription,

    // Handlers
    handleAddGameType,
    handleRemoveGameType,
    handleImageUpload,
    handleRemoveImage,
    handleSubmit,

    // Refs
    fileInputRef,
  };
};
