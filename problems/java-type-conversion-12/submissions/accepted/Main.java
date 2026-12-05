import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next().replace("$", "").replace(",", "");
        double price = Double.parseDouble(s);
        System.out.printf("%.2f%n", price * 0.8);
    }
}
