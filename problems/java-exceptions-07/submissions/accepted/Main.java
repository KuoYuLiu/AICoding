import java.util.*;

public class Main {
    static long balance;

    static void withdraw(long x) {
        if (x <= 0) throw new IllegalArgumentException("invalid amount");
        if (x > balance) throw new IllegalStateException("insufficient funds");
        balance -= x;
    }

    static void deposit(long x) {
        if (x <= 0) throw new IllegalArgumentException("invalid amount");
        balance += x;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        balance = sc.nextLong();
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String op = sc.next();
            long x = sc.nextLong();
            try {
                if (op.equals("withdraw")) withdraw(x);
                else deposit(x);
            } catch (IllegalArgumentException | IllegalStateException e) {
                System.out.println(e.getMessage());
            }
        }
        System.out.println("balance " + balance);
    }
}
