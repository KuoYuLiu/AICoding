import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        String[] m = new String[r];
        int x = 0, y = 0;
        for (int i = 0; i < r; i++) {
            m[i] = sc.next();
            int j = m[i].indexOf('S');
            if (j >= 0) {
                x = i;
                y = j;
            }
        }
        String cmd = sc.next();
        int steps = 0;
        for (char ch : cmd.toCharArray()) {
            int nx = x, ny = y;
            if (ch == 'U') nx--;
            else if (ch == 'D') nx++;
            else if (ch == 'L') ny--;
            else ny++;
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && m[nx].charAt(ny) != '#') {
                x = nx;
                y = ny;
                steps++;
            }
        }
        System.out.println((x + 1) + " " + (y + 1) + " " + steps);
    }
}
