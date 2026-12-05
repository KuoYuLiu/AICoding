import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double h = sc.nextDouble(), w = sc.nextDouble();
        System.out.printf("%.2f%n", w / (h * h));
    }
}
