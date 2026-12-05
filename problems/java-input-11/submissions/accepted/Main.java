import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int pos = 0, neg = 0;
        while (true) {
            int x = sc.nextInt();
            if (x == 0) break;
            if (x > 0) pos++;
            else neg++;
        }
        System.out.println(pos + " " + neg);
    }
}
