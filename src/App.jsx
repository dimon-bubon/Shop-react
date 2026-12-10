import { Route, Routes } from './router';
import Layout from './components/Layout';
import About from './pages/About';
import Account from './pages/Account';
import Cart from './pages/Cart';
import Catalog from './pages/Catalog';
import Compare from './pages/Compare';
import Contacts from './pages/Contacts';
import Delivery from './pages/Delivery';
import Favorites from './pages/Favorites';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Order from './pages/Order';
import Product from './pages/Product';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/catalog" element={<Catalog />} />
        <Route path="/product/:productId" element={<Product />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order" element={<Order />} />
        <Route path="/order/:productId" element={<Order />} />
        <Route path="/account" element={<Account />} />
        <Route path="/about" element={<About />} />
        <Route path="/delivery" element={<Delivery />} />
        <Route path="/contacts" element={<Contacts />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
