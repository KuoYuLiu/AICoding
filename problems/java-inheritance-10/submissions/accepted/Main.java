import java.util.*;

public class Main {
    interface Payable {
        String name();
        long amount();
    }

    static class Employee implements Payable {
        private String who;
        private long salary;
        Employee(String who, long salary) { this.who = who; this.salary = salary; }
        public String name() { return who; }
        public long amount() { return salary; }
    }

    static class Invoice implements Payable {
        private String item;
        private long qty, price;
        Invoice(String item, long qty, long price) { this.item = item; this.qty = qty; this.price = price; }
        public String name() { return item; }
        public long amount() { return qty * price; }
    }

    static class Contractor implements Payable {
        private String who;
        private long hours, rate;
        Contractor(String who, long hours, long rate) { this.who = who; this.hours = hours; this.rate = rate; }
        public String name() { return who; }
        public long amount() { return hours * rate; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<Payable> items = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            if (kind.equals("employee")) items.add(new Employee(name, sc.nextLong()));
            else if (kind.equals("invoice")) items.add(new Invoice(name, sc.nextLong(), sc.nextLong()));
            else items.add(new Contractor(name, sc.nextLong(), sc.nextLong()));
        }
        long total = 0;
        for (Payable p : items) {
            System.out.println(p.name() + " " + p.amount());
            total += p.amount();
        }
        System.out.println("total " + total);
    }
}
