import { useState, useRef } from "react";
import { useMutation } from "@apollo/client/react";
import { GameType, ScheduleType } from "@/types";
import { CREATE_GAME, CREATE_STORE, GET_STORES } from "@/lib/graphql/operations";
import type {
  CreateGameMutation,
  CreateGameVariables,
  CreateStoreMutation,
  CreateStoreVariables,
} from "@/lib/graphql/types";

export const useCreateStoreModal = (onClose: () => void) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [createStore, { loading: isCreatingStore }] = useMutation<
    CreateStoreMutation,
    CreateStoreVariables
  >(CREATE_STORE, {
    refetchQueries: [{ query: GET_STORES }],
  });
  const [createGame, { loading: isCreatingGame }] = useMutation<
    CreateGameMutation,
    CreateGameVariables
  >(CREATE_GAME);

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

  const handleSubmit = async () => {
    if (!name.trim() || !location.trim()) {
      alert("지점명과 지역은 필수 입력 항목입니다.");
      return;
    }

    try {
      const result = await createStore({
        variables: {
          input: {
            name: name.trim(),
            location: location.trim(),
            address: address.trim() || null,
            imageUrl: imageUrl.trim() || "https://picsum.photos/seed/texhol-store/600/400",
          },
        },
      });

      const storeId = result.data?.createStore.store.id;

      if (storeId) {
        await Promise.all(
          gameTypes.map((gameType) =>
            createGame({
              variables: {
                input: {
                  storeId,
                  name: gameType.name,
                  scheduleType: gameType.scheduleType as CreateGameVariables["input"]["scheduleType"],
                  dayOfWeek: gameType.dayOfWeek ?? null,
                  description: gameType.description ?? null,
                },
              },
            })
          )
        );
      }

      onClose();
    } catch (error) {
      console.error("Failed to create store:", error);
      alert("지점 생성 중 오류가 발생했습니다.");
    }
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
    isSubmitting: isCreatingStore || isCreatingGame,

    // Refs
    fileInputRef,
  };
};
