import java.util.*;

public class Main {
    static abstract class Account {
        protected String id;
        protected long balance = 0;

        Account(String id) {
            this.id = id;
        }

        abstract String type();
        abstract boolean canWithdraw(long x);
        abstract void monthEnd();

        void deposit(long x) {
            balance += x;
        }

        boolean withdraw(long x) {
            if (!canWithdraw(x)) return false;
            balance -= x;
            return true;
        }

        String show() {
            return id + " " + type() + " " + balance;
        }
    }

    static class Checking extends Account {
        private long limit;
        Checking(String id, long limit) { super(id); this.limit = limit; }
        String type() { return "checking"; }
        boolean canWithdraw(long x) { return balance - x >= -limit; }
        void monthEnd() {
            if (balance < 0) balance -= 10;
        }
    }

    static class Savings extends Account {
        private int rate;
        Savings(String id, int rate) { super(id); this.rate = rate; }
        String type() { return "savings"; }
        boolean canWithdraw(long x) { return x <= balance; }
        void monthEnd() {
            balance += balance * rate / 100;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Map<String, Account> accounts = new HashMap<>();
        List<Account> order = new ArrayList<>();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("open")) {
                String kind = sc.next(), id = sc.next();
                long v = sc.nextLong();
                if (accounts.containsKey(id)) {
                    System.out.println("exists");
                    continue;
                }
                Account a = kind.equals("checking") ? new Checking(id, v) : new Savings(id, (int) v);
                accounts.put(id, a);
                order.add(a);
                System.out.println("opened");
            } else if (cmd.equals("deposit") || cmd.equals("withdraw")) {
                Account a = accounts.get(sc.next());
                long x = sc.nextLong();
                if (a == null) {
                    System.out.println("no account");
                } else if (cmd.equals("deposit")) {
                    a.deposit(x);
                    System.out.println("ok");
                } else {
                    System.out.println(a.withdraw(x) ? "ok" : "fail");
                }
            } else if (cmd.equals("transfer")) {
                Account from = accounts.get(sc.next()), to = accounts.get(sc.next());
                long x = sc.nextLong();
                if (from == null || to == null) {
                    System.out.println("no account");
                } else if (from.withdraw(x)) {
                    to.deposit(x);
                    System.out.println("ok");
                } else {
                    System.out.println("fail");
                }
            } else if (cmd.equals("month")) {
                for (Account a : order) a.monthEnd();
            } else {
                Account a = accounts.get(sc.next());
                System.out.println(a == null ? "no account" : a.show());
            }
        }
    }
}
