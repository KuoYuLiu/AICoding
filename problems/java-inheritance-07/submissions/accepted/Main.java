import java.util.*;

public class Main {
    static class Account {
        protected long balance = 0;

        void deposit(long x) {
            balance += x;
        }

        boolean withdraw(long x) {
            if (x > balance) {
                System.out.println("fail");
                return false;
            }
            balance -= x;
            System.out.println("ok");
            return true;
        }

        long getBalance() {
            return balance;
        }
    }

    static class SavingsAccount extends Account {
        private int withdrawals = 0;

        @Override
        boolean withdraw(long x) {
            if (withdrawals >= 3) {
                System.out.println("limit");
                return false;
            }
            boolean done = super.withdraw(x);
            if (done) withdrawals++;
            return done;
        }

        void addInterest(int r) {
            balance += balance * r / 100;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        SavingsAccount acc = new SavingsAccount();
        for (int i = 0; i < q; i++) {
            String cmd = sc.next();
            if (cmd.equals("deposit")) acc.deposit(sc.nextLong());
            else if (cmd.equals("withdraw")) acc.withdraw(sc.nextLong());
            else if (cmd.equals("interest")) acc.addInterest(sc.nextInt());
            else System.out.println(acc.getBalance());
        }
    }
}
