import java.util.*;

public class Main {
    static boolean win(char[][] b, char p) {
        for (int i = 0; i < 3; i++) {
            if (b[i][0] == p && b[i][1] == p && b[i][2] == p) return true;
            if (b[0][i] == p && b[1][i] == p && b[2][i] == p) return true;
        }
        return (b[0][0] == p && b[1][1] == p && b[2][2] == p) || (b[0][2] == p && b[1][1] == p && b[2][0] == p);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        char[][] b = new char[3][];
        int x = 0, o = 0;
        for (int i = 0; i < 3; i++) {
            b[i] = sc.next().toCharArray();
            for (char ch : b[i]) {
                if (ch == 'X') x++;
                if (ch == 'O') o++;
            }
        }
        boolean wx = win(b, 'X'), wo = win(b, 'O');
        if ((x != o && x != o + 1) || (wx && wo) || (wx && x != o + 1) || (wo && x != o)) System.out.println("invalid");
        else if (wx) System.out.println("X wins");
        else if (wo) System.out.println("O wins");
        else if (x + o == 9) System.out.println("draw");
        else System.out.println("ongoing");
    }
}
