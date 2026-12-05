using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Character {
        public string Name;
        protected int hp, atk;

        public Character(string name, int hp, int atk) {
            Name = name;
            this.hp = hp;
            this.atk = atk;
        }

        public int Hp { get { return hp; } }
        public bool Alive() { return hp > 0; }

        public virtual int AttackPower() {
            return atk;
        }

        public virtual int TakeDamage(int d) {
            hp -= d;
            return d;
        }

        public void Attack(Character target) {
            int done = target.TakeDamage(AttackPower());
            Console.WriteLine(Name + " hits " + target.Name + " for " + done + " (hp " + Math.Max(0, target.Hp) + ")");
        }
    }

    class Warrior : Character {
        public Warrior(string name, int hp, int atk) : base(name, hp, atk) {}

        public override int TakeDamage(int d) {
            return base.TakeDamage(Math.Max(1, d - 3));
        }
    }

    class Mage : Character {
        int attacks = 0;

        public Mage(string name, int hp, int atk) : base(name, hp, atk) {}

        public override int AttackPower() {
            attacks++;
            return attacks % 3 == 0 ? atk * 2 : atk;
        }
    }

    class Archer : Character {
        public Archer(string name, int hp, int atk) : base(name, hp, atk) {}
    }

    static Character Make(string kind, string name, int hp, int atk) {
        if (kind == "warrior") return new Warrior(name, hp, atk);
        if (kind == "mage") return new Mage(name, hp, atk);
        return new Archer(name, hp, atk);
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        var c = new Character[2];
        for (int i = 0; i < 2; i++) {
            string kind = Next(), name = Next();
            int hp = NextInt(), atk = NextInt();
            c[i] = Make(kind, name, hp, atk);
        }
        int turn = 0;
        while (c[0].Alive() && c[1].Alive()) {
            c[turn].Attack(c[1 - turn]);
            turn = 1 - turn;
        }
        Console.WriteLine((c[0].Alive() ? c[0] : c[1]).Name + " wins");
    }
}
