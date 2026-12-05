import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long a = sc.nextLong();
            char op = sc.next().charAt(0);
            long b = sc.nextLong();
            switch (op) {
            case '+': System.out.println(a + b); break;
            case '-': System.out.println(a - b); break;
            case '*': System.out.println(a * b); break;
            case '/':
            case '%':
                if (b == 0) System.out.println("error");
                else System.out.println(op == '/' ? a / b : a % b);
                break;
            default: System.out.println("unknown");
            }
        }
    }
}
