import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long sum = 0;
        int ok = 0, bad = 0;
        for (String s : sc.nextLine().trim().split("\\s+")) {
            try {
                sum += Integer.parseInt(s);
                ok++;
            } catch (NumberFormatException e) {
                bad++;
            }
        }
        System.out.println(ok == 0 ? "no data" : String.format("%.2f", (double) sum / ok));
        System.out.println(bad);
    }
}
