import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextLong()) {
            long a = sc.nextLong();
            char op = sc.next().charAt(0);
            long b = sc.nextLong();
            if ((op == '/' || op == '%') && b == 0) System.out.println("error");
            else if (op == '+') System.out.println(a + b);
            else if (op == '-') System.out.println(a - b);
            else if (op == '*') System.out.println(a * b);
            else if (op == '/') System.out.println(a / b);
            else System.out.println(a % b);
        }
    }
}
