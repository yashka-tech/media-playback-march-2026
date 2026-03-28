"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";
import { useUploadMediaWithTags } from "@/lib/services/media";
import { useSectorList } from "@/lib/services/sectors";
import { useFieldOfPlayList } from "@/lib/services/field-of-play";
import { Loader2, Upload, X } from "lucide-react";
import type { MediaType } from "@/lib/services/media";
import type { Sector } from "@/lib/services/sectors";
import type { FieldOfPlay } from "@/lib/services/field-of-play";

const uploadSchema = z.object({
  file: z.instanceof(File).refine((file) => file.size > 0, "File is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["VIDEO", "IMAGE"]),
});

type UploadFormData = z.infer<typeof uploadSchema>;

export function UploadForm() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sectorIds, setSectorIds] = useState<string[]>([]);
  const [fieldOfPlayIds, setFieldOfPlayIds] = useState<string[]>([]);
  const uploadMutation = useUploadMediaWithTags();
  const { data: sectorsData } = useSectorList({ limit: 100 });
  const { data: fieldOfPlayData } = useFieldOfPlayList({ limit: 100 });

  const sectors = sectorsData?.items ?? [];
  const fieldsOfPlay = fieldOfPlayData?.items ?? [];

  const sectorAnchor = useComboboxAnchor();
  const fieldOfPlayAnchor = useComboboxAnchor();

  const selectedSectors = sectors.filter((s) => sectorIds.includes(s.id));
  const selectedFieldsOfPlay = fieldsOfPlay.filter((f) =>
    fieldOfPlayIds.includes(f.id)
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  const type = watch("type");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setValue("file", file, { shouldValidate: true });
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setValue("file", null as any, { shouldValidate: false });
  };

  const onSubmit = async (data: UploadFormData) => {
    if (!data.file) return;

    try {
      await uploadMutation.mutateAsync({
        file: data.file,
        title: data.title,
        description: data.description,
        type: data.type,
        sector_ids: sectorIds,
        field_of_play_ids: fieldOfPlayIds,
      });
      reset();
      setSelectedFile(null);
      setSectorIds([]);
      setFieldOfPlayIds([]);
    } catch (error) {
      console.error("upload error: ", error);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Media</CardTitle>
        <CardDescription>Upload a new video or image file</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="file" className="text-sm font-medium">
              File
            </label>
            {!selectedFile ? (
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="file-upload"
                  className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click to upload</span> or
                      drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Video or Image files
                    </p>
                  </div>
                  <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept="video/*,image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            ) : (
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-2">
                  <div>
                    <p className="text-sm font-medium">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(selectedFile.size)}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={removeFile}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            )}
            {errors.file && (
              <p className="text-sm text-destructive">{errors.file.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="type" className="text-sm font-medium">
              Type
            </label>
            <Select
              value={type}
              onValueChange={(value) => setValue("type", value as MediaType)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select media type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="VIDEO">Video</SelectItem>
                <SelectItem value="IMAGE">Image</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-destructive">{errors.type.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <Input
              id="title"
              placeholder="Enter media title"
              {...register("title")}
            />
            {errors.title && (
              <p className="text-sm text-destructive">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description (Optional)
            </label>
            <Input
              id="description"
              placeholder="Enter media description"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <fieldset>
              <legend id="sectors-label" className="text-sm font-medium mb-1">
                Sectors (Optional)
              </legend>
              <Combobox<Sector, true>
                items={sectors}
                multiple
                value={selectedSectors}
                onValueChange={(v) =>
                  setSectorIds(v ? v.map((s: Sector) => s.id) : [])
                }
                itemToStringLabel={(s) => s.name}
                itemToStringValue={(s) => s.id}
                isItemEqualToValue={(a, b) => a.id === b.id}
              >
                <ComboboxChips ref={sectorAnchor}>
                  <ComboboxValue>
                    {(values) =>
                      (values as Sector[]).map((s) => (
                        <ComboboxChip key={s.id}>{s.name}</ComboboxChip>
                      ))
                    }
                  </ComboboxValue>
                  <ComboboxChipsInput placeholder="Add sector" />
                </ComboboxChips>
                <ComboboxContent anchor={sectorAnchor}>
                  <ComboboxEmpty>No sectors found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem key={item.id} value={item}>
                        {item.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </fieldset>
          </div>

          <div className="space-y-2">
            <fieldset>
              <legend
                id="field-of-play-label"
                className="text-sm font-medium mb-1"
              >
                Fields of play (Optional)
              </legend>
              <Combobox<FieldOfPlay, true>
                items={fieldsOfPlay}
                multiple
                value={selectedFieldsOfPlay}
                onValueChange={(v) =>
                  setFieldOfPlayIds(v ? v.map((f: FieldOfPlay) => f.id) : [])
                }
                itemToStringLabel={(f) => f.name}
                itemToStringValue={(f) => f.id}
                isItemEqualToValue={(a, b) => a.id === b.id}
              >
                <ComboboxChips ref={fieldOfPlayAnchor}>
                  <ComboboxValue>
                    {(values) =>
                      (values as FieldOfPlay[]).map((f) => (
                        <ComboboxChip key={f.id}>{f.name}</ComboboxChip>
                      ))
                    }
                  </ComboboxValue>
                  <ComboboxChipsInput placeholder="Add field of play" />
                </ComboboxChips>
                <ComboboxContent anchor={fieldOfPlayAnchor}>
                  <ComboboxEmpty>No fields of play found.</ComboboxEmpty>
                  <ComboboxList>
                    {(item) => (
                      <ComboboxItem key={item.id} value={item}>
                        {item.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </fieldset>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Upload Media
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
