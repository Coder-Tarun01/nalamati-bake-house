import { Breadcrumb } from '../components/Breadcrumb';
import { Gallery } from '../components/Gallery';

export const GalleryPage = () => {
  return (
    <>
      <Breadcrumb current="Gallery" />
      <Gallery />
    </>
  );
};
