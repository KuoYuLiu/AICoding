import java.util.*;

public class Main {
    static class Character {
        protected String name;
        protected int hp, atk;

        Character(String name, int hp, int atk) {
            this.name = name;
            this.hp = hp;
            this.atk = atk;
        }

        boolean alive() { return hp > 0; }

        int attackPower() {
            return atk;
        }

        int takeDamage(int d) {
            hp -= d;
            return d;
        }

        void attack(Character target) {
            int done = target.takeDamage(attackPower());
            System.out.println(name + " hits " + target.name + " for " + done + " (hp " + Math.max(0, target.hp) + ")");
        }
    }

    static class Warrior extends Character {
        Warrior(String name, int hp, int atk) { super(name, hp, atk); }

        @Override
        int takeDamage(int d) {
            return super.takeDamage(Math.max(1, d - 3));
        }
    }

    static class Mage extends Character {
        private int attacks = 0;

        Mage(String name, int hp, int atk) { super(name, hp, atk); }

        @Override
        int attackPower() {
            attacks++;
            return attacks % 3 == 0 ? atk * 2 : atk;
        }
    }

    static class Archer extends Character {
        Archer(String name, int hp, int atk) { super(name, hp, atk); }
    }

    static Character make(String kind, String name, int hp, int atk) {
        if (kind.equals("warrior")) return new Warrior(name, hp, atk);
        if (kind.equals("mage")) return new Mage(name, hp, atk);
        return new Archer(name, hp, atk);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Character[] c = new Character[2];
        for (int i = 0; i < 2; i++) {
            c[i] = make(sc.next(), sc.next(), sc.nextInt(), sc.nextInt());
        }
        int turn = 0;
        while (c[0].alive() && c[1].alive()) {
            c[turn].attack(c[1 - turn]);
            turn = 1 - turn;
        }
        System.out.println((c[0].alive() ? c[0] : c[1]).name + " wins");
    }
}
