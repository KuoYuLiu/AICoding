import java.util.*;

public class Main {
    static class Item {
        String name;
        long price, qty;

        Item(String name, long price, long qty) {
            this.name = name;
            this.price = price;
            this.qty = qty;
        }
    }

    static class Cart {
        private ArrayList<Item> items = new ArrayList<>();

        void add(String name, long price, long qty) {
            for (Item it : items)
                if (it.name.equals(name)) {
                    it.qty += qty;
                    return;
                }
            items.add(new Item(name, price, qty));
        }

        boolean remove(String name) {
            return items.removeIf(it -> it.name.equals(name));
        }

        long total() {
            long t = 0;
            for (Item it : items) t += it.price * it.qty;
            return t;
        }

        String list() {
            if (items.isEmpty()) return "empty";
            StringBuilder sb = new StringBuilder();
            for (Item it : items) sb.append(sb.length() > 0 ? " " : "").append(it.name).append(" x").append(it.qty);
            return sb.toString();
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Cart cart = new Cart();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("add")) cart.add(sc.next(), sc.nextLong(), sc.nextLong());
            else if (cmd.equals("remove")) {
                String name = sc.next();
                if (!cart.remove(name)) System.out.println("no " + name);
            } else if (cmd.equals("total")) System.out.println(cart.total());
            else System.out.println(cart.list());
        }
    }
}
