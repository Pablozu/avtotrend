import { HomeBrands } from '@/components/catalog/HomeBrands';

export default function HomePage() {
  return (
    <main>
      <h1 className="display-title">AvtoTrend</h1>
      <p className="page-subtitle mt-3">Выберите категорию</p>
      <HomeBrands />
    </main>
  );
}
