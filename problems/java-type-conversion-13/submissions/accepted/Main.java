import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        System.out.println(a / b * c);
        System.out.printf("%.2f%n", a / b * (double) c);
        System.out.printf("%.2f%n", (double) a / b * c);
    }
}
