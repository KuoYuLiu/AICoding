import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), count = 0;
        while (sc.hasNextInt()) {
            int g = sc.nextInt();
            count++;
            if (g < a) System.out.println("bigger");
            else if (g > a) System.out.println("smaller");
            else {
                System.out.println("correct");
                break;
            }
        }
        System.out.println(count);
    }
}
