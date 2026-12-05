import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        sc.nextLine();
        double[] sum = new double[3];
        int count = 0;
        while (sc.hasNextLine()) {
            String line = sc.nextLine().trim();
            if (line.isEmpty()) continue;
            String[] p = line.split(",");
            int total = 0;
            for (int k = 0; k < 3; k++) {
                int v = Integer.parseInt(p[k + 1]);
                total += v;
                sum[k] += v;
            }
            System.out.println(p[0] + " " + total);
            count++;
        }
        System.out.printf("%.2f %.2f %.2f%n", sum[0] / count, sum[1] / count, sum[2] / count);
    }
}
