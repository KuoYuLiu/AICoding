import java.util.*;

public class Main {
    static double bmi(double kg, double m) {
        return kg / (m * m);
    }

    static String level(double b) {
        if (b < 18.5) return "under";
        if (b < 24) return "normal";
        if (b < 27) return "over";
        return "obese";
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double h = sc.nextDouble(), w = sc.nextDouble();
        double b = bmi(w, h / 100);
        System.out.printf("%.1f %s%n", b, level(b));
    }
}
