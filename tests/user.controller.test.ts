import { Test, TestingModule } from "@nestjs/testing";
import { UserController } from "../src/user/user.controller";
import { UserService } from "../src/user/user.service";
import { UpdateUserDto } from "../src/user/dto";

// tests/user.controller.test.ts

describe("UserController - update", () => {
  let controller: UserController;
  let userService: { update: jest.Mock };

  beforeEach(async () => {
    userService = {
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: userService }],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should call userService.update with correct params and return result", async () => {
    const id = "uuid-1234";
    const dto: UpdateUserDto = { first_name: "Test", email: "test@mail.com" };
    const expected = { id, ...dto };
    userService.update.mockResolvedValue(expected);

    const result = await controller.update(id, dto);

    expect(userService.update).toHaveBeenCalledWith(id, dto);
    expect(result).toEqual(expected);
  });

  it("should propagate errors from userService.update", async () => {
    const id = "uuid-1234";
    const dto: UpdateUserDto = { first_name: "Test", email: "test@mail.com" };
    userService.update.mockRejectedValue(new Error("Update failed"));

    await expect(controller.update(id, dto)).rejects.toThrow("Update failed");
    expect(userService.update).toHaveBeenCalledWith(id, dto);
  });
});
