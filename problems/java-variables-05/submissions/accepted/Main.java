import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double c = sc.nextDouble();
        double f = c * 9 / 5 + 32;
        double k = c + 273.15;
        System.out.printf("%.1f %.2f%n", f, k);
    }
}
