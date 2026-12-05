import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long sum = 0;
        int count = 0;
        while (sc.hasNextLong()) {
            sum += sc.nextLong();
            count++;
        }
        System.out.println(count + " " + sum);
    }
}
