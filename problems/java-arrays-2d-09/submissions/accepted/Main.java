import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        String[] m = new String[r];
        for (int i = 0; i < r; i++) m[i] = sc.next();
        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};
        for (int i = 0; i < r; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = 0; j < c; j++) {
                if (m[i].charAt(j) == '#') {
                    sb.append('#');
                    continue;
                }
                int k = 0;
                for (int d = 0; d < 4; d++) {
                    int x = i + dr[d], y = j + dc[d];
                    if (x >= 0 && x < r && y >= 0 && y < c && m[x].charAt(y) == '#') k++;
                }
                sb.append(k);
            }
            System.out.println(sb);
        }
    }
}
