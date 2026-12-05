import java.util.*;

public class Main {
    static class Product {
        String name;
        long price, qty;

        Product(String name, long price, long qty) {
            this.name = name;
            this.price = price;
            this.qty = qty;
        }

        long finalPrice() {
            return price * qty;
        }
    }

    static class DiscountProduct extends Product {
        private int percent;

        DiscountProduct(String name, long price, long qty, int percent) {
            super(name, price, qty);
            this.percent = percent;
        }

        @Override
        long finalPrice() {
            return super.finalPrice() * (100 - percent) / 100;
        }
    }

    static class BundleProduct extends Product {
        BundleProduct(String name, long price, long qty) {
            super(name, price, qty);
        }

        @Override
        long finalPrice() {
            return price * (qty - qty / 3);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long total = 0;
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            long price = sc.nextLong(), qty = sc.nextLong();
            Product p;
            if (kind.equals("discount")) p = new DiscountProduct(name, price, qty, sc.nextInt());
            else if (kind.equals("bundle")) p = new BundleProduct(name, price, qty);
            else p = new Product(name, price, qty);
            System.out.println(p.name + " " + p.finalPrice());
            total += p.finalPrice();
        }
        System.out.println("total " + total);
    }
}
