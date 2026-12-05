import java.util.*;

public class Main {
    static class Account {
        private long balance = 0;

        void deposit(long x) {
            balance += x;
        }

        boolean withdraw(long x) {
            if (x > balance) return false;
            balance -= x;
            return true;
        }

        long getBalance() {
            return balance;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Account acc = new Account();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String op = sc.next();
            long x = sc.nextLong();
            if (op.equals("deposit")) acc.deposit(x);
            else if (!acc.withdraw(x)) System.out.println("insufficient");
        }
        System.out.println(acc.getBalance());
    }
}
