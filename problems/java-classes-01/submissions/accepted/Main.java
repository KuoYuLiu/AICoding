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

        long perimeter() {
            return 2 * (width + height);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            Rectangle r = new Rectangle(sc.nextLong(), sc.nextLong());
            System.out.println(r.area() + " " + r.perimeter());
        }
    }
}
