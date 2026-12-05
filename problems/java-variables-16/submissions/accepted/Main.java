import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int dist = sc.nextInt(), night = sc.nextInt();
        int base = 85, extra = 0;
        if (dist > 1250) extra = (dist - 1250 + 199) / 200 * 5;
        int add = night == 1 ? 20 : 0;
        System.out.println(base + " " + extra + " " + add + " " + (base + extra + add));
    }
}
