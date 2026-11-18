import { Breadcrumb } from '../components/Breadcrumb';
import { Products } from '../components/Products';

export const ProductsPage = () => {
  return (
    <>
      <Breadcrumb current="Our Products" />
      <Products />
    </>
  );
};
