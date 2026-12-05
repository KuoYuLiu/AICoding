#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
#include <memory>
using namespace std;

class Character {
protected:
    string name;
    int hp, atk;
public:
    Character(string n, int h, int a) : name(n), hp(h), atk(a) {}
    virtual ~Character() {}

    string getName() const { return name; }
    int getHp() const { return hp; }
    bool alive() const { return hp > 0; }

    virtual int attackPower() {
        return atk;
    }

    virtual int takeDamage(int d) {
        hp -= d;
        return d;
    }

    void attack(Character& target) {
        int done = target.takeDamage(attackPower());
        cout << name << " hits " << target.getName() << " for " << done
             << " (hp " << max(0, target.getHp()) << ")\n";
    }
};

class Warrior : public Character {
public:
    Warrior(string n, int h, int a) : Character(n, h, a) {}

    int takeDamage(int d) override {
        return Character::takeDamage(max(1, d - 3));
    }
};

class Mage : public Character {
    int attacks = 0;
public:
    Mage(string n, int h, int a) : Character(n, h, a) {}

    int attackPower() override {
        attacks++;
        return attacks % 3 == 0 ? atk * 2 : atk;
    }
};

class Archer : public Character {
public:
    Archer(string n, int h, int a) : Character(n, h, a) {}
};

Character* make(string kind, string name, int hp, int atk) {
    if (kind == "warrior") return new Warrior(name, hp, atk);
    if (kind == "mage") return new Mage(name, hp, atk);
    return new Archer(name, hp, atk);
}

int main() {
    Character* c[2];
    for (int i = 0; i < 2; i++) {
        string kind, name;
        int hp, atk;
        cin >> kind >> name >> hp >> atk;
        c[i] = make(kind, name, hp, atk);
    }
    int turn = 0;
    while (c[0]->alive() && c[1]->alive()) {
        c[turn]->attack(*c[1 - turn]);
        turn = 1 - turn;
    }
    cout << (c[0]->alive() ? c[0] : c[1])->getName() << " wins\n";
    delete c[0];
    delete c[1];
    return 0;
}
