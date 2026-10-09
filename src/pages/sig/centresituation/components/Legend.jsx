import { useTranslation } from "react-i18next";

export default function Legend() {
  const { t } = useTranslation();

  return (
    <div className="absolute left-2 top-2 bg-background/50 rounded shadow-md p-2 w-[150px]">
      <div className="mt-1 space-y-0"></div>
    </div>
  );
}
