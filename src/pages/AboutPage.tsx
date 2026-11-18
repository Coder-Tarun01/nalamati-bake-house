import { About } from '../components/About';
import { Breadcrumb } from '../components/Breadcrumb';
import { WhyChooseUs } from '../components/WhyChooseUs';

export const AboutPage = () => {
  return (
    <>
      <Breadcrumb current="About" />
      <About />
      <WhyChooseUs />
    </>
  );
};
