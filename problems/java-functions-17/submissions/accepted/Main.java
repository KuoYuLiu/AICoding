import java.util.*;

public class Main {
    static boolean canApply(char op, long b) {
        return !((op == '/' || op == '%') && b == 0);
    }

    static long apply(long a, char op, long b) {
        switch (op) {
            case '+': return a + b;
            case '-': return a - b;
            case '*': return a * b;
            case '/': return a / b;
            default: return a % b;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long total = 0;
        for (int i = 0; i < n; i++) {
            long a = sc.nextLong();
            char op = sc.next().charAt(0);
            long b = sc.nextLong();
            if (canApply(op, b)) {
                long r = apply(a, op, b);
                System.out.println(r);
                total += r;
            } else {
                System.out.println("error");
            }
        }
        System.out.println(total);
    }
}
