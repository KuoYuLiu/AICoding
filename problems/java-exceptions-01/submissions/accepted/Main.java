import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            int a = sc.nextInt(), b = sc.nextInt();
            try {
                System.out.println(a / b);
            } catch (ArithmeticException e) {
                System.out.println("error: divide by zero");
            }
        }
    }
}
