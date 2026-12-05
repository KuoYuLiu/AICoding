import java.util.*;

public class Main {
    static class Rectangle {
        long width, height;

        Rectangle(long width, long height) {
            this.width = width;
            this.height = height;
        }

        long area() {
            return width * height;
        }
    }

    static class Square extends Rectangle {
        Square(long side) {
            super(side, side);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            String kind = sc.next();
            Rectangle r;
            if (kind.equals("R")) r = new Rectangle(sc.nextLong(), sc.nextLong());
            else r = new Square(sc.nextLong());
            System.out.println(r.area());
        }
    }
}
