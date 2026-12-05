import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[][] m = new int[n][3];
        for (int i = 0; i < n; i++) {
            m[i][0] = sc.nextInt();
            m[i][1] = sc.nextInt();
            m[i][2] = i + 1;
        }
        Arrays.sort(m, (a, b) -> a[1] != b[1] ? Integer.compare(a[1], b[1]) : Integer.compare(a[2], b[2]));
        ArrayList<String> chosen = new ArrayList<>();
        int end = -1;
        for (int[] x : m)
            if (x[0] >= end) {
                chosen.add(String.valueOf(x[2]));
                end = x[1];
            }
        System.out.println(chosen.size());
        System.out.println(String.join(" ", chosen));
    }
}
