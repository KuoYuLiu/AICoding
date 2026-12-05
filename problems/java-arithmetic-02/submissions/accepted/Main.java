import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), h = sc.nextInt();
        System.out.printf("%.1f%n", (a + b) * h / 2.0);
    }
}
