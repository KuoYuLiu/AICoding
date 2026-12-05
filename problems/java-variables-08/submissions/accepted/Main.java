import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double money = sc.nextDouble(), rate = sc.nextDouble();
        int years = sc.nextInt();
        for (int y = 1; y <= years; y++) {
            money = money * (1 + rate / 100);
            System.out.printf("%.2f%n", money);
        }
    }
}
