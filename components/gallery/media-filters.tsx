"use client";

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
import { useSectorList } from "@/lib/services/sectors";
import { useFieldOfPlayList } from "@/lib/services/field-of-play";
import type { MediaType } from "@/lib/services/media";
import type { Sector } from "@/lib/services/sectors";
import type { FieldOfPlay } from "@/lib/services/field-of-play";

interface MediaFiltersProps {
  type?: MediaType;
  onTypeChange: (type: MediaType | undefined) => void;
  sectorIds?: string[];
  fieldOfPlayIds?: string[];
  onSectorIdsChange?: (ids: string[]) => void;
  onFieldOfPlayIdsChange?: (ids: string[]) => void;
}

export function MediaFilters({
  type,
  onTypeChange,
  sectorIds = [],
  fieldOfPlayIds = [],
  onSectorIdsChange,
  onFieldOfPlayIdsChange,
}: Readonly<MediaFiltersProps>) {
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

  return (
    <div className="flex flex-wrap gap-4">
      <Select
        value={type || "all"}
        onValueChange={(value) =>
          onTypeChange(value === "all" ? undefined : (value as MediaType))
        }
      >
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Filter by type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="VIDEO">Video</SelectItem>
          <SelectItem value="IMAGE">Image</SelectItem>
        </SelectContent>
      </Select>

      {onSectorIdsChange && (
        <Combobox<Sector, true>
          items={sectors}
          multiple
          value={selectedSectors}
          onValueChange={(v) =>
            onSectorIdsChange(v ? v.map((s: Sector) => s.id) : [])
          }
          itemToStringLabel={(s) => s.name}
          itemToStringValue={(s) => s.id}
          isItemEqualToValue={(a, b) => a.id === b.id}
        >
          <ComboboxChips
            ref={sectorAnchor}
            className="w-[200px] min-w-[200px]"
          >
            <ComboboxValue>
              {(values) =>
                (values as Sector[]).map((s) => (
                  <ComboboxChip key={s.id}>{s.name}</ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput
              placeholder={
                sectorIds.length === 0 ? "All Sectors" : "Filter sectors..."
              }
            />
          </ComboboxChips>
          <ComboboxContent anchor={sectorAnchor} className="w-[200px]">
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
      )}

      {onFieldOfPlayIdsChange && (
        <Combobox<FieldOfPlay, true>
          items={fieldsOfPlay}
          multiple
          value={selectedFieldsOfPlay}
          onValueChange={(v) =>
            onFieldOfPlayIdsChange(v ? v.map((f: FieldOfPlay) => f.id) : [])
          }
          itemToStringLabel={(f) => f.name}
          itemToStringValue={(f) => f.id}
          isItemEqualToValue={(a, b) => a.id === b.id}
        >
          <ComboboxChips
            ref={fieldOfPlayAnchor}
            className="w-[200px] min-w-[200px]"
          >
            <ComboboxValue>
              {(values) =>
                (values as FieldOfPlay[]).map((f) => (
                  <ComboboxChip key={f.id}>{f.name}</ComboboxChip>
                ))
              }
            </ComboboxValue>
            <ComboboxChipsInput
              placeholder={
                fieldOfPlayIds.length === 0
                  ? "All Fields of play"
                  : "Filter fields..."
              }
            />
          </ComboboxChips>
          <ComboboxContent anchor={fieldOfPlayAnchor} className="w-[200px]">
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
      )}
    </div>
  );
}
