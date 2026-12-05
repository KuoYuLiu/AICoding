import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        if (a.equals(b)) System.out.println("draw");
        else if ((a.equals("rock") && b.equals("scissors")) || (a.equals("scissors") && b.equals("paper")) || (a.equals("paper") && b.equals("rock"))) System.out.println("player1");
        else System.out.println("player2");
    }
}
