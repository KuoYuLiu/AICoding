import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt(), gen = sc.nextInt();
        char[][] m = new char[r][];
        for (int i = 0; i < r; i++) m[i] = sc.next().toCharArray();
        for (int t = 0; t < gen; t++) {
            char[][] nxt = new char[r][c];
            for (int i = 0; i < r; i++)
                for (int j = 0; j < c; j++) {
                    int k = 0;
                    for (int di = -1; di <= 1; di++)
                        for (int dj = -1; dj <= 1; dj++) {
                            int x = i + di, y = j + dj;
                            if ((di != 0 || dj != 0) && x >= 0 && x < r && y >= 0 && y < c && m[x][y] == '#') k++;
                        }
                    if (m[i][j] == '#') nxt[i][j] = (k == 2 || k == 3) ? '#' : '.';
                    else nxt[i][j] = k == 3 ? '#' : '.';
                }
            m = nxt;
        }
        for (char[] row : m) System.out.println(new String(row));
    }
}
