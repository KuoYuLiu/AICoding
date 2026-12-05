import java.util.*;

public class Main {
    static double toFahrenheit(double c) {
        if (c < -273.15) throw new IllegalArgumentException("below absolute zero");
        return c * 9 / 5 + 32;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            double c = sc.nextInt();
            try {
                System.out.printf("%.1f%n", toFahrenheit(c));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
