import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double total = 0;
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            double price = sc.nextDouble();
            int qty = sc.nextInt();
            System.out.printf("%s x%d = %.2f%n", name, qty, price * qty);
            total += price * qty;
        }
        System.out.printf("TOTAL %.2f%n", total);
    }
}
