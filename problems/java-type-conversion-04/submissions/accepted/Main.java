import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double x = sc.nextDouble();
        int n = (int) x;
        System.out.println(n);
        System.out.printf("%.2f%n", x - n);
    }
}
