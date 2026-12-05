import java.util.*;

public class Main {
    static class Book {
        boolean out = false;
        int times = 0;
    }

    static class Library {
        private TreeMap<String, Book> books = new TreeMap<>();

        String add(String t) {
            if (books.containsKey(t)) return "exists";
            books.put(t, new Book());
            return "";
        }

        String borrow(String t) {
            Book b = books.get(t);
            if (b == null) return "no such book";
            if (b.out) return "unavailable";
            b.out = true;
            b.times++;
            return "ok";
        }

        String giveBack(String t) {
            Book b = books.get(t);
            if (b == null) return "no such book";
            if (!b.out) return "not borrowed";
            b.out = false;
            return "ok";
        }

        void report() {
            for (Map.Entry<String, Book> e : books.entrySet())
                System.out.println(e.getKey() + " " + (e.getValue().out ? "out" : "in") + " " + e.getValue().times);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Library lib = new Library();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("report")) {
                lib.report();
                continue;
            }
            String t = sc.next(), msg;
            if (cmd.equals("add")) msg = lib.add(t);
            else if (cmd.equals("borrow")) msg = lib.borrow(t);
            else msg = lib.giveBack(t);
            if (!msg.isEmpty()) System.out.println(msg);
        }
    }
}
