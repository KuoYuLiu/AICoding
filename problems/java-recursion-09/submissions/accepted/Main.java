import java.util.*;

public class Main {
    static String toBin(int n) {
        if (n < 2) return String.valueOf(n);
        return toBin(n / 2) + (n % 2);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) System.out.println(toBin(sc.nextInt()));
    }
}
