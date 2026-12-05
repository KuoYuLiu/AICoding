import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int h = n / 100, t = n / 10 % 10, o = n % 10;
        System.out.println(h + " " + t + " " + o + " " + (h + t + o));
        System.out.println(o * 100 + t * 10 + h);
    }
}
