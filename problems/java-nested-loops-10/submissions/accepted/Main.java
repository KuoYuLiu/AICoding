import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt(), n = sc.nextInt();
        boolean found = false;
        for (int x = 0; x * 5 <= m; x++) {
            for (int y = 0; x * 5 + y * 3 <= m; y++) {
                int z = n - x - y;
                if (z >= 0 && z % 3 == 0 && x * 5 + y * 3 + z / 3 == m) {
                    System.out.println(x + " " + y + " " + z);
                    found = true;
                }
            }
        }
        if (!found) System.out.println("none");
    }
}
